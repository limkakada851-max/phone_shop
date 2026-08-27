//--------------------For loop--------------------//
//Syntax
//For (Start, Stop, Step ) {statement}
//0->100
//For(+)
for(let i = 0; i <= 10; i+=2){
    console.log('i = ' + i)
}

for(let a = 0; a <=20; a+=5){
    console.log('a = ' + a)
}

//For (-)
for(let i = 10; i >=0; i-=2){
    console.log('i = ' + i)
}



console.log("Excercise 1")
let n = 10;
for(let i = 2; i <= n; i+=2){
    console.log('i = ' + i)
}

console.log("Excercise 2")
let m = 20;
for(let i = 3; i<= m; i+=4){
    console.log('i = ' + i)
}


//--------------------Nasted loop--------------------//
for(var i = 1; i <= 5; i++){
    for(var j = 1; j <= i; j++){
        
    }
}


//do while loop
var h = 50;
do{
    console.log("I love U")
    h+=50;
}while(h<=1000);


//array. foreach(function){
//}
let fruit = ["apple","banana","bluebery","mango"]
for(var i = 0; i<4; i++){
    console.log(i+" " + fruit[i])
}

let fruits = [
    "apple","banana","bluebery","mango",
    "apple","banana","bluebery","mango",
    "apple","banana","bluebery","mango",
    "apple","banana","bluebery","mango"]
for(var i = 0; i<fruits.length; i++){
    console.log(i+" " + fruits[i])
}

fruits.forEach((value,index)=>{
    console.log(index+ " "+value)
})
