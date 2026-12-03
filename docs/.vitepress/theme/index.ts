import DefaultTheme from 'vitepress/theme'
import GardenLayout from './GardenLayout.vue'
import VisualEmbed from './VisualEmbed.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout: GardenLayout,
  enhanceApp({ app }: { app: any }) {
    app.component('VisualEmbed', VisualEmbed)
  }
}
