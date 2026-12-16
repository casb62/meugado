package com.casb.meugado.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {
	
	@Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
	
	@Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                // Libera a tela de login, a tela de cadastro e arquivos estáticos
                .requestMatchers("/login.html", "/cadastro.html", "/css/**", "/js/**", "/images/**").permitAll()
                // Libera o endpoint POST da API para permitir criar um novo usuário sem estar logado
                .requestMatchers(HttpMethod.POST, "/api/usuarios").permitAll()
                // Qualquer outra página exige login
                .anyRequest().authenticated()
            )
            .formLogin(form -> form
                    .loginPage("/login.html")               // Sua tela personalizada
                    .loginProcessingUrl("/login")           // URL que processa o formulário (POST)
                    .defaultSuccessUrl("/index.html", true) // Tela principal após entrar
                    .failureUrl("/login.html?error=true")   // Volta para o login com aviso de erro
                    .permitAll()
                )
                .logout(logout -> logout
                    .logoutSuccessUrl("/login.html?logout=true")
                    .permitAll()
                );
        
        return http.build();
    }
}
            