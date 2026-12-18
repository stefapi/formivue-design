import { h } from 'vue'
import { message } from '../../../shared/language'

export const BusinessDemoGuide = () =>
  h(
    'details',
    {
      class:
        'mb-1 max-h-[30vh] shrink-0 overflow-auto rounded border bg-background px-2 py-1 text-xs',
    },
    [
      h(
        'summary',
        { class: 'cursor-pointer font-medium' },
        message([
          'Travel request · Test guide',
          'Demande de déplacement · Guide de test',
          'Solicitud de viaje · Guía de prueba',
        ]),
      ),
      h('ol', { class: 'list-decimal space-y-1 py-2 pl-5' }, [
        h(
          'li',
          message([
            'Review both local GET requests in Connectors. In Preview, select Madrid to reveal the contact field.',
            'Dans Connecteurs, consultez les deux requêtes GET locales. Dans Aperçu, choisissez Madrid pour afficher le contact.',
            'Revisa las dos solicitudes GET locales en Conectores. En Vista previa, selecciona Madrid para mostrar el contacto.',
          ]),
        ),
        h(
          'li',
          message([
            'Run Travel quote. At €720, justification becomes mandatory. Try €499, then inspect the threshold in Rules.',
            'Exécutez Devis de voyage. À 720 €, la justification devient obligatoire. Essayez 499 €, puis consultez le seuil dans Règles.',
            'Ejecuta Presupuesto de viaje. Con 720 € se exige una justificación. Prueba 499 € y consulta el umbral en Reglas.',
          ]),
        ),
        h(
          'li',
          message([
            'In Simulator, replay both scenarios and inspect the rule debugger.',
            'Dans Simulateur, rejouez les deux scénarios et consultez le débogueur.',
            'En Simulador, repite ambos escenarios y consulta el depurador.',
          ]),
        ),
        h(
          'li',
          message([
            'In Preview, enter a justification and start the workflow. Approve once and reopen Preview to resume at Finance.',
            'Dans Aperçu, justifiez le budget et lancez le circuit. Approuvez une fois puis rouvrez l’aperçu pour reprendre à l’étape Finance.',
            'En Vista previa, justifica el presupuesto e inicia el circuito. Aprueba una vez y vuelve a la vista previa para reanudar en Finanzas.',
          ]),
        ),
      ]),
    ],
  )
