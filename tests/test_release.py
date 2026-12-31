"""Exercise release failure paths without a registry, SSH or a Docker daemon."""
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

REPO = Path(__file__).resolve().parents[1]
IMAGE = "ghcr.io/m-tsaroev/supplydesk:"
OLD, NEW = IMAGE + "a" * 40, IMAGE + "b" * 40


class ReleaseTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix="supplydesk-release-")
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.bin = self.root / "bin"
        self.bin.mkdir()
        self.log = self.root / "docker.log"
        self.env = dict(os.environ, PATH=f"{self.bin}:{os.environ['PATH']}",
                        DOCKER_LOG=str(self.log))
        self.install_mock("docker", '''#!/usr/bin/env python3
import json, os, sys
args = sys.argv[1:]
with open(os.environ['DOCKER_LOG'], 'a') as f:
    f.write(json.dumps({'args': args, 'image': os.environ.get('CLIENT_IMAGE')}) + '\\n')
if os.environ.get('FAIL_PULL') and 'pull' in args and 'client' in args:
    sys.exit(1)
if os.environ.get('FAIL_NEW') == os.environ.get('CLIENT_IMAGE') and 'up' in args and 'client' in args:
    sys.exit(1)
''')
        self.install_mock("rsync", '''#!/usr/bin/env python3
import shutil, sys
shutil.copytree(sys.argv[-2], sys.argv[-1], dirs_exist_ok=True)
''')
        (self.root / ".env").write_text("CERTBOT_EMAIL=test@example.com\n")
        (self.root / ".deploy").mkdir()
        (self.root / ".deploy/current-image").write_text(OLD + "\n")
        shutil.copytree(REPO / "infra", self.root / "infra")
        shutil.copy(REPO / "compose.yaml", self.root / "compose.yaml")
        self.incoming = self.root / ".incoming.test"
        self.incoming.mkdir()
        shutil.copytree(REPO / "infra", self.incoming / "infra")
        shutil.copy(REPO / "compose.yaml", self.incoming / "compose.yaml")

    def install_mock(self, name, content):
        p = self.bin / name
        p.write_text(content)
        p.chmod(0o700)

    def run_release(self, mode="deploy", image=NEW):
        args = ["bash", str(REPO / "infra/server-release.sh"), mode, str(self.root)]
        if image:
            args.append(image)
        if mode == "deploy":
            args.append(str(self.incoming))
        return subprocess.run(args, env=self.env, text=True, capture_output=True)

    def state(self, name):
        return (self.root / ".deploy" / name).read_text().strip()

    def test_release_preserves_env_and_records_history(self):
        original = (self.root / ".env").read_bytes()
        result = self.run_release()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(self.state("current-image"), NEW)
        self.assertEqual(self.state("previous-image"), OLD)
        self.assertEqual((self.root / ".env").read_bytes(), original)
        commands = self.log.read_text()
        self.assertNotIn('--build', commands)
        self.assertNotIn('--force-recreate', commands)
        self.assertNotIn('"restart"', commands)
        self.assertIn('reload.sh', commands)

    def test_unhealthy_image_restores_old_image(self):
        self.env["FAIL_NEW"] = NEW
        result = self.run_release()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Previous client image restored", result.stderr)
        self.assertEqual(self.state("current-image"), OLD)
        self.assertFalse((self.root / ".deploy/previous-image").exists())

    def test_pull_failure_does_not_change_active_config(self):
        self.env["FAIL_PULL"] = "1"
        active = (self.root / "compose.yaml").read_bytes()
        result = self.run_release()
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual((self.root / "compose.yaml").read_bytes(), active)
        self.assertNotIn('"up"', self.log.read_text())

    def test_manual_rollback(self):
        self.assertEqual(self.run_release().returncode, 0)
        result = self.run_release("rollback", image=None)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(self.state("current-image"), OLD)
        self.assertEqual(self.state("previous-image"), NEW)

    def test_rejects_non_sha_image(self):
        result = self.run_release(image=IMAGE + "latest")
        self.assertNotEqual(result.returncode, 0)
        self.assertFalse(self.log.exists())

    def test_initial_release_has_no_previous_image(self):
        (self.root / ".deploy/current-image").unlink()
        result = self.run_release()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(self.state("current-image"), NEW)
        self.assertFalse((self.root / ".deploy/previous-image").exists())

    def test_retry_same_sha_keeps_previous_image(self):
        self.assertEqual(self.run_release().returncode, 0)
        self.incoming.mkdir()
        shutil.copytree(REPO / "infra", self.incoming / "infra")
        shutil.copy(REPO / "compose.yaml", self.incoming / "compose.yaml")
        self.assertEqual(self.run_release().returncode, 0)
        self.assertEqual(self.state("previous-image"), OLD)

    def test_changed_startup_script_restarts_only_that_service(self):
        with (self.incoming / "infra/nginx/start.sh").open("a") as f:
            f.write("\n# Updated startup script\n")
        result = self.run_release()
        self.assertEqual(result.returncode, 0, result.stderr)
        import json
        restarts = [json.loads(line)["args"] for line in self.log.read_text().splitlines()
                    if '"restart"' in line]
        self.assertEqual(len(restarts), 1)
        self.assertEqual(restarts[0][-2:], ["restart", "nginx"])

    def test_server_lock_prevents_simultaneous_release(self):
        import fcntl
        with (self.root / ".deploy/release.lock").open("w") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            process = subprocess.Popen(
                ["bash", str(REPO / "infra/server-release.sh"), "rollback", str(self.root), OLD],
                env=self.env, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            try:
                with self.assertRaises(subprocess.TimeoutExpired):
                    process.communicate(timeout=0.3)
                self.assertFalse(self.log.exists())
            finally:
                fcntl.flock(lock, fcntl.LOCK_UN)
                process.communicate(timeout=5)
            self.assertEqual(process.returncode, 0)


if __name__ == "__main__":
    unittest.main()
