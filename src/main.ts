import { createApp } from 'vue'
import { createPinia } from 'pinia'
import vue3GoogleLogin from 'vue3-google-login'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { observePlugin } from '@nestjs/observe-browser/vue'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'
import DialogService from 'primevue/dialogservice'
import { es } from 'primelocale/js/es.js'
import Aura from '@primeuix/themes/aura'
import { API_URL, GOOGLE_CLIENT_ID, IS_PROD_ENV, OBSERVE_PUBLIC_KEY } from '@/utils'
import router from '@/router'
import App from '@/App.vue'

import '@/assets/tailwind.css'
import '@/assets/styles.scss'

export const queryClient = new QueryClient()

const app = createApp(App)
const pinia = createPinia()

pinia.use(piniaPluginPersistedstate)

app.use(pinia)
app.use(router)

app.use(observePlugin, {
  publicKey: OBSERVE_PUBLIC_KEY,
  enabled: IS_PROD_ENV,
  tracePropagationTargets: [new URL(API_URL).origin],
})

app.use(vue3GoogleLogin, { clientId: GOOGLE_CLIENT_ID })

app.use(PrimeVue, {
  locale: es,
  theme: {
    preset: Aura,
    options: { darkModeSelector: '.app-dark' },
  },
})

app.use(ToastService)
app.use(ConfirmationService)
app.use(DialogService)
app.use(VueQueryPlugin, { queryClient })

app.mount('#app')
