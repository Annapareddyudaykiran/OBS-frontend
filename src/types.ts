export type Book = { id:number; description:string; title:string; authors:string[]; isbn:string; genres:string[]; price:number; quantity:number; publicationYear:number; publisher:string; language:string; pages:number };
export type Named = { id:number; name:string };
export type Order = { id:number; bookId:number[]; customerId:number; quantity:number[]; createdAt?:string; updatedAt?:string; shippingAt?:string; totalAmount:number; status:Named; shipper:Named; paymentMethod:Named; paid:boolean; discount:number };
export type Address = { streetAddress:string; city:string; state:string; postalCode:string; country:string };
export type User = { id:number; name:string; email:string; phone:string; address:Address; role:Named };
