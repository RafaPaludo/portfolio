export default defineAppConfig({
  global: {
    picture: {
      dark: '/hero/foto-profile-me.png',
      light: '/hero/foto-profile-me.png',
      alt: 'Foto perfil Rafael Paludo'
    },
    meetingLink: 'https://wa.me/48988435490',
    email: 'rafael.ricardopp@gmail.com',
    available: true
  },
  ui: {
    colors: {
      primary: 'teal',
      neutral: 'neutral'
    },
    pageHero: {
      slots: {
        container: 'py-18 sm:py-24 lg:py-32',
        title: 'mx-auto max-w-xl text-pretty text-3xl sm:text-4xl lg:text-5xl',
        description: 'mt-2 text-md mx-auto max-w-2xl text-pretty sm:text-md text-muted'
      }
    }
  },
  footer: {
    credits: `Feito com 💚 • © ${new Date().getFullYear()}`,
    colorMode: false,
    links: [{
      'icon': 'i-simple-icons-github',
      'to': 'https://github.com/RafaPaludo',
      'target': '_blank',
      'aria-label': 'GitHub de Rafael Paludo'
    }]
  }
})
