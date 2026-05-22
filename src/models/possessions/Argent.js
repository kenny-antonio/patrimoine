import Possession from './Possession.js';

export default class Argent extends Possession {
  constructor(possesseur, libelle, valeur, dateDebut, dateFin, tauxAmortissement, txInteret) {
    super(possesseur, libelle, valeur, dateDebut, dateFin, tauxAmortissement);
    this.txInteret = txInteret || 0;
  }

  getValeur(date) {
    if (date < this.dateDebut) return 0;
    const eff = this.dateFin && date > this.dateFin ? this.dateFin : date;
    const ans = (eff - this.dateDebut) / (1000 * 60 * 60 * 24 * 365.25);
    if (this.txInteret > 0) {
      return this.valeur * Math.pow(1 + this.txInteret / 100, ans);
    }
    return Math.max(0, this.valeur - this.valeur * (ans * (this.tauxAmortissement || 0) / 100));
  }
}
