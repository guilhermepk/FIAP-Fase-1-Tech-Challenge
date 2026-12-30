import { stringArrayToString } from "@/_common/utils/string-array-to-string.util";
import { InvalidStockValueError } from "../errors/invalid-stock-value.error";

export class StockAmount {
  private value: number;

  /**
   * Deve ser um número inteiro positivo
   */
  constructor(
    value: number
  ) {

    this.validateValue(value);
    this.value = value;
  }

  getValue(): number {
    return this.value;
  }

  private validateValue(value: number): void {
    let invalidityReasons: Array<string> = [];

    if (Number.isNaN(value)) invalidityReasons.push('um número');
    else if (!Number.isFinite(value)) {
      invalidityReasons.push('um número finito');
    } else {
      if (!Number.isInteger(value)) invalidityReasons.push('um número inteiro');
      else if (!Number.isSafeInteger(value)) invalidityReasons.push(`menor que o limite permitido (${Number.MAX_SAFE_INTEGER})`);
      if (value < 0) invalidityReasons.push('maior ou igual a zero');
    }

    if (invalidityReasons.length > 0) {
      const message: string = `O valor de estoque "${value}" é inválido, pois deve ser ` + stringArrayToString(invalidityReasons);
      throw new InvalidStockValueError(message);
    }
  }
}