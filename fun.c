#include<stdio.h>
void indian(){
	printf("Namaste");
}
void french(){
	printf("Bonjour");
}
int main(){
	char a;
	printf("which nation: I/F \n");
	scanf("%c",&a);
	if(a=='I'){
		indian();
	}
	else if(a=='F'){
		french();
	}
	return 0;
}
