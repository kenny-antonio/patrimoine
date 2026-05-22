import { createContext, useContext, useReducer, useEffect } from 'react';
import { saveState, loadState } from '../utils/storage.js';
import { todayStr, dateInNMonths } from '../utils/format.js';

const DEFAULT_STATE = {
  personne: { nom: 'John Doe' },
  possessions: [
    { type: 'BienMateriel', libelle: 'MacBook Pro',  valeur: 4_000_000, dateDebut: '2023-12-25', dateFin: null, taux: 5,  jour: null, txInteret: null, cat: 'Technologie', devise: 'Ar' },
    { type: 'FluxPositif',  libelle: 'Alternance',   valeur: 500_000,   dateDebut: '2023-01-01', dateFin: null, taux: null,jour: 1,    txInteret: null, cat: 'Revenu',      devise: 'Ar' },
    { type: 'FluxNegatif',  libelle: 'Survie',       valeur: -300_000,  dateDebut: '2023-01-01', dateFin: null, taux: null,jour: 2,    txInteret: null, cat: 'Charges',     devise: 'Ar' },
    { type: 'Argent',       libelle: 'Épargne CEM',  valeur: 1_200_000, dateDebut: '2022-06-01', dateFin: null, taux: 0,   jour: null, txInteret: 4,    cat: 'Épargne',     devise: 'Ar' },
    { type: 'BienMateriel', libelle: 'Véhicule',     valeur: 8_000_000, dateDebut: '2021-03-15', dateFin: null, taux: 10,  jour: null, txInteret: null, cat: 'Transport',   devise: 'Ar' },
  ],
  objectifs: [
    { titre: 'Épargne 5M Ar', cible: 5_000_000, type: 'Argent',  echeance: '2026-12-31' },
    { titre: 'Patrimoine 20M Ar', cible: 20_000_000, type: 'total', echeance: '2027-06-01' },
  ],
  alertes: [],
  categories: ['Technologie', 'Revenu', 'Charges', 'Épargne', 'Transport', 'Immobilier', 'Investissement', 'Autre'],
  docs: [],
  currency: 'Ar',
  rates: { EUR: 4800, USD: 4100 },
  theme: 'light',
  dateEval: todayStr(),
  dateSim: dateInNMonths(12),
  history: [],
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_DATE_EVAL':   return { ...state, dateEval: action.payload };
    case 'SET_DATE_SIM':    return { ...state, dateSim: action.payload };
    case 'SET_CURRENCY':    return { ...state, currency: action.payload };
    case 'SET_RATES':       return { ...state, rates: { ...state.rates, ...action.payload } };
    case 'SET_THEME':       return { ...state, theme: action.payload };
    case 'SET_PERSONNE':    return { ...state, personne: { ...state.personne, ...action.payload } };

    case 'ADD_POSSESSION':
      return { ...state, history: [...state.history.slice(-20), state.possessions], possessions: [...state.possessions, action.payload] };
    case 'UPDATE_POSSESSION':
      return { ...state, history: [...state.history.slice(-20), state.possessions], possessions: state.possessions.map((p, i) => i === action.index ? action.payload : p) };
    case 'DELETE_POSSESSION':
      return { ...state, history: [...state.history.slice(-20), state.possessions], possessions: state.possessions.filter((_, i) => i !== action.index) };
    case 'UNDO':
      if (!state.history.length) return state;
      return { ...state, possessions: state.history[state.history.length - 1], history: state.history.slice(0, -1) };

    case 'ADD_OBJECTIF':    return { ...state, objectifs: [...state.objectifs, action.payload] };
    case 'DELETE_OBJECTIF': return { ...state, objectifs: state.objectifs.filter((_, i) => i !== action.index) };

    case 'ADD_ALERTE':      return { ...state, alertes: [...state.alertes, action.payload] };
    case 'DELETE_ALERTE':   return { ...state, alertes: state.alertes.filter((_, i) => i !== action.index) };

    case 'ADD_CAT':         return { ...state, categories: [...state.categories, action.payload] };
    case 'DELETE_CAT':      return { ...state, categories: state.categories.filter((_, i) => i !== action.index) };

    case 'ADD_DOC':         return { ...state, docs: [...state.docs, action.payload] };
    case 'DELETE_DOC':      return { ...state, docs: state.docs.filter((_, i) => i !== action.index) };

    case 'IMPORT':          return { ...DEFAULT_STATE, ...action.payload, history: [] };
    case 'RESET':           return { ...DEFAULT_STATE };

    default: return state;
  }
}

const PatrimoineContext = createContext(null);

export function PatrimoineProvider({ children }) {
  const saved = loadState();
  const [state, dispatch] = useReducer(reducer, saved || DEFAULT_STATE);

  useEffect(() => {
    const { history, ...toSave } = state;
    saveState(toSave);
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state]);

  return (
    <PatrimoineContext.Provider value={{ state, dispatch }}>
      {children}
    </PatrimoineContext.Provider>
  );
}

export function usePatrimoine() {
  const ctx = useContext(PatrimoineContext);
  if (!ctx) throw new Error('usePatrimoine must be inside PatrimoineProvider');
  return ctx;
}
