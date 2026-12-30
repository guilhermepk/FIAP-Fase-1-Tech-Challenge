import { describe, expect, it } from "@jest/globals";
import { Stock } from '../../../../src/stock-item/domain/value-objects/stock.vo';
import { InvalidStockValue } from "../../../../src/stock-item/domain/errors/invalid-stock-value.error";


describe("instanciar valor de estoque", () => {
  it('deveria aceitar', () => {
    const value: number = 11;
    const stock = new Stock(value);
    expect(stock.get_value()).toBe(value);
  });

  it('deveria negar por ser NaN', () => {
    const value: number = Number('Not a Number');
    expect(() => new Stock(value)).toThrow(InvalidStockValue);
    expect(() => new Stock(value)).toThrow(`O valor de estoque "${value}" é inválido, pois deve ser um número`);
  });

  it('deveria negar por ser um valor infinito', () => {
    const value: number = 1 / 0;
    expect(() => new Stock(value)).toThrow(InvalidStockValue);
    expect(() => new Stock(value)).toThrow(`O valor de estoque "${value}" é inválido, pois deve ser um número finito`);
  });

  it("deveria negar por ser número negativo", () => {
    const value: number = -11;
    expect(() => new Stock(value)).toThrow(InvalidStockValue);
    expect(() => new Stock(value)).toThrow(`O valor de estoque "${value}" é inválido, pois deve ser maior ou igual a zero`);
  });

  it("deveria negar por ser número decimal", () => {
    const value: number = 1.1;
    expect(() => new Stock(value)).toThrow(InvalidStockValue);
    expect(() => new Stock(value)).toThrow(`O valor de estoque "${value}" é inválido, pois deve ser um número inteiro`);
  });

  it('deveria concatenar os erros de número negativo e decimal', () => {
    const value: number = -1.1;
    expect(() => new Stock(value)).toThrow(InvalidStockValue);
    expect(() => new Stock(value)).toThrow(`O valor de estoque "${value}" é inválido, pois deve ser um número inteiro e maior ou igual a zero`);
  });
});
