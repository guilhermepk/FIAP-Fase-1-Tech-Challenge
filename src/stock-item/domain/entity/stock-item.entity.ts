import { Money } from "../../../_common/domain/value-objects/money.vo";
import { Stock } from "../value-objects/stock.vo";

export class StockItem {
  constructor(
    readonly name: string,
    readonly price: Money,
    readonly stock: Stock
  ) { }
}