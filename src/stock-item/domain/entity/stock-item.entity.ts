import { Money } from "../../../_common/domain/value-objects/money.vo";
import { StockAmount } from "../value-objects/stock.vo";
import { randomUUID } from 'node:crypto';

export class StockItem {
  constructor(
    readonly id: string = randomUUID(),
    readonly name: string,
    readonly price: Money,
    readonly stockAmount: StockAmount
  ) { }
}