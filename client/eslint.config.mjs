import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import { defineConfig, globalIgnores } from 'eslint/config'

const layers = ['app', 'widgets', 'features', 'entities', 'shared']

const sliceBoundaries = layers.map((layer, index) => {
	const restrictedLayers = layers
		.slice(0, layer === 'shared' ? index : index + 1)
		.map(name => '@/' + name + '/**')

	return {
		files: ['src/' + layer + '/**/*.{ts,tsx}'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					patterns: [
						{
							group: restrictedLayers,
							message:
								'Внутри слайса используй относительные пути. Между слоями импортируй только из нижележащих слоёв.'
						},
						{
							group: [
								'@/widgets/*/*',
								'@/features/*/*',
								'@/entities/*/*',
								'@/shared/ui/*/*'
							],
							message:
								'Импортируй из публичного index.ts слайса или UI-компонента.'
						}
					]
				}
			]
		}
	}
})

const eslintConfig = defineConfig([
	...nextVitals,
	...nextTs,
	...sliceBoundaries,
	// Override default ignores of eslint-config-next.
	globalIgnores([
		// Default ignores of eslint-config-next:
		'.next/**',
		'out/**',
		'build/**',
		'next-env.d.ts'
	])
])

export default eslintConfig
