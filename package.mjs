import { readFile, writeFile } from 'node:fs/promises'
const deps = ['@fontsource-variable/inter', 'lucide-react', 'react', 'react-dom', 'scheduler']
const notices = await Promise.all(
  deps.map(async (name) => name + '\n' + (await readFile('node_modules/' + name + '/LICENSE', 'utf8'))),
)
const html = await readFile('dist/index.html', 'utf8')
const licensed = html.replace(
  '</body>',
  '<script type="text/plain" id="third-party-licenses">' + notices.join('\n') + '</script></body>',
)
await writeFile('dist/index.html', licensed)
await writeFile('Orbit Goal Planner.html', licensed)
