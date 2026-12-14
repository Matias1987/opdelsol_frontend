const CENTAVOS = 100;

export const DecimalHelper = {
  /**
   * Convierte a número seguro
   */
  toNumber(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  },

  /**
   * Convierte a centavos enteros
   */
  toCents(value) {
    return Math.round(this.toNumber(value) * CENTAVOS);
  },

  /**
   * Convierte centavos a decimal
   */
  fromCents(cents) {
    return cents / CENTAVOS;
  },

  /**
   * Suma precisa
   */
  add(...values) {
    const cents = values.reduce(
      (total, value) => total + this.toCents(value),
      0
    );

    return this.fromCents(cents);
  },

  /**
   * Resta precisa
   */
  subtract(a, b) {
    return this.fromCents(
      this.toCents(a) - this.toCents(b)
    );
  },

  /**
   * Compara igualdad
   */
  equals(a, b) {
    return this.toCents(a) === this.toCents(b);
  },

  /**
   * Mayor que
   */
  greaterThan(a, b) {
    return this.toCents(a) > this.toCents(b);
  },

  /**
   * Mayor o igual
   */
  greaterOrEquals(a, b) {
    return this.toCents(a) >= this.toCents(b);
  },

  /**
   * Menor que
   */
  lessThan(a, b) {
    return this.toCents(a) < this.toCents(b);
  },

  /**
   * Menor o igual
   */
  lessOrEquals(a, b) {
    return this.toCents(a) <= this.toCents(b);
  },

  /**
   * Es cero
   */
  isZero(value) {
    return this.toCents(value) === 0;
  },

  /**
   * Redondea a 2 decimales
   */
  round(value) {
    return this.fromCents(this.toCents(value));
  },

  /**
   * Formato monetario
   */
  format(value) {
    return this.round(value).toFixed(2);
  },
};