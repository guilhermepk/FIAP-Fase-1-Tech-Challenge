import { describe, expect, it } from "@jest/globals";
import { StockAmount } from '../../../../src/stock-item/domain/value-objects/stock.vo';
import { InvalidStockValueError } from "../../../../src/stock-item/domain/errors/invalid-stock-value.error";


describe("instanciar valor de estoque", () => {
  it('deveria ser instanciado com o valor informado', () => {
    const value: number = 11;
    const stock = new StockAmount(value);
    expect(stock.getValue()).toBe(value);
  });

  it('deveria negar por ser NaN', () => {
    const value: number = Number('Not a Number');
    expect(() => new StockAmount(value)).toThrow(InvalidStockValueError);
    expect(() => new StockAmount(value)).toThrow(`O valor de estoque "${value}" é inválido, pois deve ser um número`);
  });

  it('deveria negar por ser um valor infinito', () => {
    const value: number = 1 / 0;
    expect(() => new StockAmount(value)).toThrow(InvalidStockValueError);
    expect(() => new StockAmount(value)).toThrow(`O valor de estoque "${value}" é inválido, pois deve ser um número finito`);
  });

  it("deveria negar por ser número negativo", () => {
    const value: number = -11;
    expect(() => new StockAmount(value)).toThrow(InvalidStockValueError);
    expect(() => new StockAmount(value)).toThrow(`O valor de estoque "${value}" é inválido, pois deve ser maior ou igual a zero`);
  });

  it("deveria negar por ser número decimal", () => {
    const value: number = 1.1;
    expect(() => new StockAmount(value)).toThrow(InvalidStockValueError);
    expect(() => new StockAmount(value)).toThrow(`O valor de estoque "${value}" é inválido, pois deve ser um número inteiro`);
  });

  it('deveria negar por ser um número maior que o integer do JavaScript', () => {
    const value: number = Number.MAX_SAFE_INTEGER + 1;
    expect(() => new StockAmount(value)).toThrow(InvalidStockValueError);
    expect(() => new StockAmount(value)).toThrow(`O valor de estoque "${value}" é inválido, pois deve ser menor que o limite permitido (${Number.MAX_SAFE_INTEGER})`);
  });

  it('deveria concatenar os erros de número negativo e decimal', () => {
    const value: number = -1.1;
    expect(() => new StockAmount(value)).toThrow(InvalidStockValueError);
    expect(() => new StockAmount(value)).toThrow(`O valor de estoque "${value}" é inválido, pois deve ser um número inteiro e maior ou igual a zero`);
  });
});
