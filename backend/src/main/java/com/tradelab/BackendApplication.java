package com.tradelab;

import com.tradelab.entities.User;
import com.tradelab.entities.Wallet;
import com.tradelab.repositories.UserRepository;
import com.tradelab.repositories.WalletRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;

@SpringBootApplication
public class BackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(BackendApplication.class, args);
	}

	@Bean
	public CommandLineRunner initDatabase(
			UserRepository userRepository,
			WalletRepository walletRepository,
			PasswordEncoder passwordEncoder
	) {
		return args -> {
			String email = "demo@tradelab.com";
			if (!userRepository.existsByEmail(email)) {
				User demoUser = User.builder()
						.name("Demo Trader")
						.email(email)
						.password(passwordEncoder.encode("password"))
						.isVerified(true)
						.build();
				User savedUser = userRepository.save(demoUser);

				Wallet wallet = Wallet.builder()
						.user(savedUser)
						.balance(new BigDecimal("100000.0000"))
						.build();
				walletRepository.save(wallet);
				System.out.println(">>> Seeded default user: demo@tradelab.com / password");
			}
		};
	}
}
