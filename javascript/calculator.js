let num1 = prompt("Enter Your Message = ")
const code = prompt("Enter ID:")
let name = prompt("Enter name:")
let qty = prompt("Enter quantity:")
let price = prompt("Enter price:")
const dollar = 4000
let totalD = qty*price
let totalR = totalD*4000;


document.write(
 
`
 <table border="2px">
       <thead>
        <tr>
            <th>#</th>
            <th>NAME</th>
            <th>PRICE</th>
            <th>QTY</th>
            <th>SUBTOTAL</th>
            <th>EXCHANGE</th>
        </tr>
       </thead>

       <tbody>
        <tr>
            <td>${code}</td>
            <td>${name}</td>
            <td>${qty}</td>
            <td>${price}</td>
            <td>${totalD}</td>
            <td>${totalR}</td>

        </tr>
       </tbody>
    </table>
`




)