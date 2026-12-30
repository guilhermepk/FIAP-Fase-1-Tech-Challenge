import { InvalidMoneyError } from "@/_common/domain/errors/invalid-money.error";

export class Money {
  private constructor(
    private cents: number
  ) { }

  static create(value: string | number): Money {
    let totalCents: number;

    if (typeof value === 'number') {
      const { cents } = Money.validateNumber(value);
      totalCents = cents;
    } else {
      const { cents } = Money.validateString(value.trim());
      totalCents = cents;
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

  private static validateString(value: string): { cents: number } {
    const match = /^(-?)(\d+)(?:[.,](\d+))?$/.exec(value);
    if (!match) throw new InvalidMoneyError(`Valor monetário inválido: "${value}"`);

    const sign: '-' | '' = match[1] === '-' ? '-' : '';
    const integerPart: string = match[2] ?? '0';
    const fractionPart: string = (match[3] ?? '0').padEnd(2, '0');

    if (fractionPart.length > 2) throw new InvalidMoneyError(`O valor monetário não pode ter mais de duas casas decimais: "${value.replace('.', ',')}"`);

    const cents = Number(sign + integerPart + fractionPart);

    if (!Number.isSafeInteger(cents)) throw new InvalidMoneyError(`Valor em centavos "${cents}" maior que o permitido (${Number.MAX_SAFE_INTEGER})`);

    return { cents };
  }

  private static validateNumber(value: number): { cents: number } {
    if (Number.isNaN(value)) throw new InvalidMoneyError('O valor monetário precisa ser um número');
    const { cents } = Money.validateString(value.toString());
    return { cents };
  }

  private toString(): string {
    const value = this.cents / 100;
    return value.toString();
  }
}