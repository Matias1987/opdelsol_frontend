import { DecimalHelper } from "./decimal_helper";

describe("DecimalHelper", () => {
  describe("toNumber", () => {
    test("convierte string numérico", () => {
      expect(DecimalHelper.toNumber("123.45")).toBe(123.45);
    });

    test("retorna 0 para undefined", () => {
      expect(DecimalHelper.toNumber(undefined)).toBe(0);
    });

    test("retorna 0 para null", () => {
      expect(DecimalHelper.toNumber(null)).toBe(0);
    });

    test("retorna 0 para texto inválido", () => {
      expect(DecimalHelper.toNumber("abc")).toBe(0);
    });

    test("retorna 0 para NaN", () => {
      expect(DecimalHelper.toNumber(NaN)).toBe(0);
    });
  });

  describe("toCents y fromCents", () => {
    test("convierte correctamente a centavos", () => {
      expect(DecimalHelper.toCents(10.25)).toBe(1025);
    });

    test("convierte correctamente desde centavos", () => {
      expect(DecimalHelper.fromCents(1025)).toBe(10.25);
    });

    test("redondea correctamente", () => {
      expect(DecimalHelper.toCents(10.555)).toBe(1056);
    });

    test("maneja valores negativos", () => {
      expect(DecimalHelper.toCents(-10.25)).toBe(-1025);
    });
  });

  describe("add", () => {
    test("suma enteros", () => {
      expect(DecimalHelper.add(10, 20)).toBe(30);
    });

    test("suma decimales con precisión", () => {
      expect(DecimalHelper.add(0.1, 0.2)).toBe(0.3);
    });

    test("suma varios valores", () => {
      expect(DecimalHelper.add(10.25, 20.15, 30.6)).toBe(61);
    });

    test("maneja valores inválidos", () => {
      expect(DecimalHelper.add(10, undefined, "abc")).toBe(10);
    });
  });

  describe("subtract", () => {
    test("resta correctamente", () => {
      expect(DecimalHelper.subtract(10, 3)).toBe(7);
    });

    test("resta decimales con precisión", () => {
      expect(DecimalHelper.subtract(0.3, 0.1)).toBe(0.2);
    });

    test("maneja resultado negativo", () => {
      expect(DecimalHelper.subtract(5, 10)).toBe(-5);
    });
  });

  describe("equals", () => {
    test("detecta igualdad exacta", () => {
      expect(DecimalHelper.equals(10, 10)).toBe(true);
    });

    test("detecta igualdad decimal", () => {
      expect(DecimalHelper.equals(DecimalHelper.add(0.1, 0.2), 0.3)).toBe(true);
    });

    test("detecta desigualdad", () => {
      expect(DecimalHelper.equals(10, 10.01)).toBe(false);
    });
  });

  describe("greaterThan", () => {
    test("mayor que", () => {
      expect(DecimalHelper.greaterThan(10.01, 10)).toBe(true);
    });

    test("igual no es mayor", () => {
      expect(DecimalHelper.greaterThan(10, 10)).toBe(false);
    });
  });

  describe("greaterOrEquals", () => {
    test("mayor", () => {
      expect(DecimalHelper.greaterOrEquals(11, 10)).toBe(true);
    });

    test("igual", () => {
      expect(DecimalHelper.greaterOrEquals(10, 10)).toBe(true);
    });

    test("menor", () => {
      expect(DecimalHelper.greaterOrEquals(9, 10)).toBe(false);
    });
  });

  describe("lessThan", () => {
    test("menor que", () => {
      expect(DecimalHelper.lessThan(9.99, 10)).toBe(true);
    });

    test("igual no es menor", () => {
      expect(DecimalHelper.lessThan(10, 10)).toBe(false);
    });
  });

  describe("lessOrEquals", () => {
    test("menor", () => {
      expect(DecimalHelper.lessOrEquals(9, 10)).toBe(true);
    });

    test("igual", () => {
      expect(DecimalHelper.lessOrEquals(10, 10)).toBe(true);
    });

    test("mayor", () => {
      expect(DecimalHelper.lessOrEquals(11, 10)).toBe(false);
    });
  });

  describe("isZero", () => {
    test("cero entero", () => {
      expect(DecimalHelper.isZero(0)).toBe(true);
    });

    test("cero decimal", () => {
      expect(DecimalHelper.isZero(0.0)).toBe(true);
    });

    test("no cero", () => {
      expect(DecimalHelper.isZero(0.01)).toBe(false);
    });
  });

  describe("round", () => {
    test("redondea hacia arriba", () => {
      expect(DecimalHelper.round(10.555)).toBe(10.56);
    });

    test("redondea hacia abajo", () => {
      expect(DecimalHelper.round(10.554)).toBe(10.55);
    });

    test("mantiene dos decimales exactos", () => {
      expect(DecimalHelper.round(10.5)).toBe(10.5);
    });
  });

  describe("format", () => {
    test("formatea con dos decimales", () => {
      expect(DecimalHelper.format(10)).toBe("10.00");
    });

    test("formatea decimal", () => {
      expect(DecimalHelper.format(10.5)).toBe("10.50");
    });

    test("formatea valor redondeado", () => {
      expect(DecimalHelper.format(10.555)).toBe("10.56");
    });
  });
});
