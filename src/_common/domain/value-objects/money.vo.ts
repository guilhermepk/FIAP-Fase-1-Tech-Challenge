import { InvalidMoneyError } from "@/_common/domain/errors/invalid-money.error";

export class Money {
  private constructor(
    private cents: number
  ) { }

  static create(value: string | number): Money {
    let totalCents: number;

    if (typeof value === 'number') {
      Money.validateNumber(value);
      totalCents = value * 100;
    } else {
      const { negative, integerPart, fractionPart } = Money.validateString(value.trim());
      totalCents = (negative ? -1 : 1) * (integerPart * 100 + fractionPart);
      Money.validateNumber(totalCents / 100);
    }

    return new Money(totalCents);
  }

  toCents(): number {
    return this.cents;
  }

  toCurrencyString(): string {
    const stringValue: string = this.toString();
    return `R$ ${stringValue}`.replace('.', ',');
  }

  private static validateString(value: string): { negative: boolean, integerPart: number, fractionPart: number } {
    const match = /^(-?)(\d+)(?:[.,](\d+))?$/.exec(value);
    if (!match) throw new InvalidMoneyError(`Valor monetário inválido: "${value}"`);

    const negative: boolean = match[1] === '-';
    const integerPart: number = Number(match[2]);
    const rawFractionPart: string = match[3] ?? '0';

    if (rawFractionPart.length > 2) throw new InvalidMoneyError(`O valor monetário não pode ter mais de duas casas decimais: "${value.replace('.', ',')}"`);

    return { negative, integerPart, fractionPart: Number(rawFractionPart) };
  }

  private static validateNumber(value: number): void {
    if (Number.isNaN(value)) throw new InvalidMoneyError('O valor monetário precisa ser um número');

    const cents: number = value * 100;

    if (!Number.isInteger(cents)) throw new InvalidMoneyError(`O valor monetário não pode ter mais de duas casas decimais: "${value.toString().replace('.', ',')}"`);

    if (!Number.isSafeInteger(cents)) throw new InvalidMoneyError(`Valor em centavos "${cents}" maior que o permitido (${Number.MAX_SAFE_INTEGER})`);
  }

  private toString(): string {
    const value = this.cents / 100;
    return value.toString();
  }
}