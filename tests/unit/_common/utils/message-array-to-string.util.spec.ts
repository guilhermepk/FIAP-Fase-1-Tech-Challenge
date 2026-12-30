import { describe, expect, it } from "@jest/globals";
import { stringArrayToString } from '../../../../src/_common/utils/string-array-to-string.util';

describe('formatar lista de mensagens em uma string', () => {
  it('deveria retornar vazio', () => {
    const array: Array<string> = [];
    expect(stringArrayToString(array)).toBe('');
  });

  it('deveria retornar só o primeiro item', () => {
    const array: Array<string> = ['Item A'];
    expect(stringArrayToString(array)).toBe('Item A');
  });

  it('deveria retornar o primeiro e o segundo item unidos por um "e"', () => {
    const array: Array<string> = ['Item A', 'Item B'];
    expect(stringArrayToString(array)).toBe('Item A e Item B');
  });


  it('deveria retornar os itens unidos por "," exceto os dois últimos unidos por um "e"', () => {
    const array: Array<string> = ['Item A', 'Item B', 'Item C'];
    expect(stringArrayToString(array)).toBe('Item A, Item B e Item C');
  });
});