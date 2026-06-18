# include<stdio.h>

int main(){
    int mark;
    printf("enter the mark : ");
scanf("%d", &mark);

if (mark > 30){
    printf("passed \n");
if (mark > 70){
    printf("very good \n");
}else{
    printf("good \n");
}
}else{
    printf("fail \n");
}
return 0;

}