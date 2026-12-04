package com.looma.looma;

import org.springframework.boot.SpringApplication; //مسؤول عن تشغيل ال spring boot 
import org.springframework.boot.autoconfigure.SpringBootApplication; //نعرف الكلاسات بانه نقطه البدايه 

@SpringBootApplication
public class LoomaApplication {

	public static void main(String[] args) {
		SpringApplication.run(LoomaApplication.class, args);
	}

}
