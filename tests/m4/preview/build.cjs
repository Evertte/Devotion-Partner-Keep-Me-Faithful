// Web preview of the welcome screen for a 375 pt picture. Not the native app:
// React Native Web draws the real component with the substitute data in host.js.
// Usage, from the repository root (nothing is installed into app/):
//   tools="$(mktemp -d)"; npm install --prefix "$tools" react-native-web@0.21.2
//   out="$(mktemp -d)"; node tests/m4/preview/build.cjs "$tools" "$out"
//   "<Chrome>" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
//     --window-size=500,812 --force-device-scale-factor=2 --virtual-time-budget=9000 \
//     --screenshot="$out/raw.png" "file://$out/frame.html#partner=Kwame"
// Always pass --virtual-time-budget, or headless Chrome can wait forever.
// Headless Chrome is at least 500 px wide, so frame.html holds the screen in a
// 375 × 812 frame: crop the left 750 × 1624 pixels of raw.png.
// index.html fixes the hour at 8, the light theme and Reduce Motion (final state).
// Add &dark=1 for the dark theme. Fades do not finish under virtual time, so
// &motion=1 is not a reliable still.
const { cpSync } = require('node:fs')
const { join, resolve } = require('node:path')
const [tools, out] = process.argv.slice(2).map((p) => resolve(p))
const app = resolve(__dirname, '../../../app')
const { build } = require(app + '/node_modules/esbuild')
const host = join(__dirname, 'host.js')
build({
  entryPoints: [join(__dirname, 'entry.tsx')],
  bundle: true,
  jsx: 'automatic',
  outfile: join(out, 'bundle.js'),
  nodePaths: [app + '/node_modules', tools + '/node_modules'],
  alias: {
    src: app + '/src',
    react: app + '/node_modules/react',
    'react-dom': app + '/node_modules/react-dom',
    'react-native': tools + '/node_modules/react-native-web',
  },
  loader: { '.jpg': 'dataurl', '.png': 'dataurl' },
  define: {
    __DEV__: 'false',
    'process.env.NODE_ENV': '"production"',
    'process.env.EXPO_PUBLIC_SUPABASE_URL': '""',
    'process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY': '""',
  },
  plugins: [
    {
      name: 'substitute-services',
      setup(b) {
        b.onResolve(
          {
            filter:
              /^(expo($|-)|react-native-safe-area-context$|.*\/data\/(client|storage)$|\.\/(client|storage)$|@react-native-community\/)/,
          },
          () => ({ path: host }),
        )
      },
    },
  ],
})
  .then(() => {
    for (const page of ['index.html', 'frame.html']) cpSync(join(__dirname, page), join(out, page))
    console.log('built ' + out)
  })
  .catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
