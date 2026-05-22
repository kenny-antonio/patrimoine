import { usePatrimoine } from '../context/PatrimoineContext.jsx'
import { calcScore, generateAlerts } from '../utils/calculs.js'
import { useCurrency } from './useCurrency.js'

export function useScore() {
  const { state } = usePatrimoine()
  const { fmt, currency, rates } = useCurrency()
  const { possessions, dateEval } = state

  const score = calcScore(possessions, dateEval, rates, fmt, currency)
  const alerts = generateAlerts(possessions, dateEval, rates, fmt, currency)

  return { score, alerts }
}
