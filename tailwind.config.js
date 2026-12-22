// Configuração do Tailwind usada para gerar css/tailwind.css.
// Depois de mudar classes no index.html, rode: npm run build:css
module.exports = {
  content: ['./index.html', './max/*.js'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
};
