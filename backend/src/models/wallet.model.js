class WalletModel{
    constructor({id, user_id, balance, currency, status, created_at}){
        this.id = id
        this.user = user_id
        this.balance = balance
        this.currency = currency
        this.status = status
        this.created_at = created_at
    }
    static fromRow(row){
        if(!row) return null
        return new WalletModel(row);
    }

    toSafeObject(){
        return {
            balance : Number(this.balance),
            currency : this.currency,
            status: this.status
        }
    }
}

module.exports = WalletModel