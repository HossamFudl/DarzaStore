class AppError extends Error{
    constructor(status, message, detail){
        super(message);
        this.status = status;
        this.details = detail
    }
}
module.exports = AppError