import { createApp } from 'vue'
import { syncExampleLanguage } from '../../shared/language'
import { copy } from './copy'
import App from './App.vue'
import './styles.css'

syncExampleLanguage(copy.pageTitle)

createApp(App).mount('#app')
