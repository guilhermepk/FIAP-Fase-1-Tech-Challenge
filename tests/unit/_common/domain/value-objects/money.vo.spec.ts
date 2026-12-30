import { Money } from '../../../../../src/_common/domain/value-objects/money.vo';
import { describe, expect, it } from "@jest/globals";
import { InvalidMoneyError } from '../../../../../src/_common/domain/errors/invalid-money.error';

describe('instanciar valor monetário', () => {

  // 1. A partir de string

  it('deveria instanciar a partir de string válida com vírgula', () => {
    const money: Money = Money.create('12,34');
    expect(money.toCents()).toBe(1_234);
  });

  it('deveria instanciar a partir de string válida com ponto', () => {
    const money: Money = Money.create('12.34');
    expect(money.toCents()).toBe(1_234);
  });

  it('deveria negar strings inválidas', () => {
    expect(() => Money.create('abcdefg')).toThrow(InvalidMoneyError);
    expect(() => Money.create('abcdefg')).toThrow('Valor monetário inválido: "abcdefg"');
  });

  it('deveria negar string com mais de duas casas decimais', () => {
    expect(() => Money.create('12,345')).toThrow(InvalidMoneyError);
    expect(() => Money.create('12,345')).toThrow('O valor monetário não pode ter mais de duas casas decimais: "12,345"');
  });

  it('deveria negar pelo número da string ser maior que o integer do JavaScript', () => {
    const rawValue: number = (Number.MAX_SAFE_INTEGER + 1) / 100;
    const stringValue: string = (rawValue).toString();
    expect(() => Money.create(stringValue)).toThrow(InvalidMoneyError);
    expect(() => Money.create(stringValue)).toThrow(`Valor em centavos "${rawValue * 100}" maior que o permitido (${Number.MAX_SAFE_INTEGER})`);
  });

  it('deveria funcionar como string apesar do IEEE 754', () => {
    const money: Money = Money.create('1.14');
    expect(money.toCents()).toBe(114);
  });

  // 2. A partir de número

  it('deveria instanciar a partir de número válido', () => {
    const money: Money = Money.create(1_234);
    expect(money.toCents()).toBe(1_234_00);
  });

  it('deveria negar por ser NaN', () => {
    expect(() => Money.create(Number('Not a Number'))).toThrow(InvalidMoneyError);
    expect(() => Money.create(Number('Not a Number'))).toThrow('O valor monetário precisa ser um número');
  });

  it('deveria negar números com mais de duas casas decimais', () => {
    expect(() => Money.create(12.345)).toThrow(InvalidMoneyError);
    expect(() => Money.create(12.345)).toThrow('O valor monetário não pode ter mais de duas casas decimais: "12,345"');
  });

  it('deveria negar por ser um número maior que o integer do JavaScript', () => {
    const value: number = (Number.MAX_SAFE_INTEGER + 1) / 100
    expect(() => Money.create(value)).toThrow(InvalidMoneyError);
    expect(() => Money.create(value)).toThrow(`Valor em centavos "${value * 100}" maior que o permitido (${Number.MAX_SAFE_INTEGER})`);
  });

  it('deveria funcionar como número apesar do IEEE 754', () => {
    const money: Money = Money.create(1.14);
    expect(money.toCents()).toBe(114);
  });
});