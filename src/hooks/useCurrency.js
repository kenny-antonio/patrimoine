import { usePatrimoine } from '../context/PatrimoineContext.jsx'
import { fmtVal } from '../utils/format.js'
import { toAr } from '../utils/calculs.js'

export function useCurrency() {
  const { state, dispatch } = usePatrimoine()
  const { currency, rates } = state

  const fmt = (n) => fmtVal(n, currency, rates)
  const convert = (v, devise) => toAr(v, devise, rates)
  const setCurrency = (c) => dispatch({ type: 'SET_CURRENCY', payload: c })
  const setRates = (r) => dispatch({ type: 'SET_RATES', payload: r })

  return { currency, rates, fmt, convert, setCurrency, setRates }
}
