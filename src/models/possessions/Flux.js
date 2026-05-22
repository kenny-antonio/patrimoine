import Possession from './Possession.js';

export default class Flux extends Possession {
  constructor(possesseur, libelle, valeur, dateDebut, dateFin, tauxAmortissement, jour, valeurConstante) {
    super(possesseur, libelle, valeur, dateDebut, dateFin, tauxAmortissement);
    this.jour = jour;
    this.valeurConstante = valeurConstante;
  }

  getValeur(date) {
    if (date < this.dateDebut) return 0;
    const fin = this.dateFin && date > this.dateFin ? this.dateFin : date;
    const montant = Math.abs(this.valeurConstante || this.valeur);
    let count = 0;
    let cur = new Date(this.dateDebut.getFullYear(), this.dateDebut.getMonth(), 1);
    while (cur <= fin) {
      const payDay = new Date(cur.getFullYear(), cur.getMonth(), this.jour || 1);
      if (payDay >= this.dateDebut && payDay <= fin) count++;
      cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
    }
    const sign = (this.valeurConstante || this.valeur) >= 0 ? 1 : -1;
    return sign * montant * count;
  }
}
