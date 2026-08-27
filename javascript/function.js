// function : is block of code
// 1, build in funcion
// 2, 

// //function no return no parameter
// function greeting(){
//     let first_name = "Rin"
//     let last_name = "Sobunream"
//     console.log('Fullname = ' + (first_name + " " + last_name))
//     console.log("Fullname = " + (last_name + " " + first_name))
//     console.log("Welcom to lesson function non return")
// }
// // Call function
// greeting()

// //function no return with parameter
// function calculator(x,y){
//     let sum = x + y;
//     let mul = x * y;
//     let div = x / y;
//     console.log('Result sum = '+ sum)
//     console.log('Result mul = '+ mul)
//     console.log('Result div = '+ div)
// }
// calculator(100,100)
// console.log("After calculator : " + calculator(100,100))

// //function return with no parameter
// function sum(){
//     let x = 1000;
//     return x;
// }
// let res = sum()
// console.log("Sum = 1000 + 1000 = " + (sum() + 1000))

//function return with parameter
function sub(x,y,z){
    x*=2;
    let sub1 = x + y + z;
    return sub1;
}
let res1 = sub(10,10,10)
console.log('Result = ' + res1)