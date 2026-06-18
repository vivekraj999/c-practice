# include<stdio.h>

int main(){
    int a;
    printf("entera");
    scanf("%d", &a);

    if (a <= 18){
        printf("teenage");
    }else if (19 < a && a <= 35){
        printf("adult");
    }else{
        printf("oldage");
    }

    return 0;
}