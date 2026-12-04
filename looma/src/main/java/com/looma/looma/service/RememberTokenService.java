package com.looma.looma.service;

import java.security.SecureRandom;
import java.util.Base64;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.time.LocalDateTime;
import java.util.List;

import com.looma.looma.entity.User;
import com.looma.looma.entity.RememberToken;
import com.looma.looma.repository.RememberTokenRepository;

import org.springframework.stereotype.Service;

@Service
public class RememberTokenService {
	
	private final SecureRandom secureRandom = new SecureRandom();

	private String generateToken() {
	    byte[] bytes = new byte[32];
	    secureRandom.nextBytes(bytes);
	    return Base64.getUrlEncoder()
	            .withoutPadding()
	            .encodeToString(bytes);
	}
	
	private String hashToken(String token) {

	    try {
	        MessageDigest digest = MessageDigest.getInstance("SHA-256");
	        byte[] hash = digest.digest(
	                token.getBytes(StandardCharsets.UTF_8));
	        return HexFormat.of().formatHex(hash);
	    } catch (NoSuchAlgorithmException e) {
	        throw new IllegalStateException("SHA-256 not available", e);
	    }
	}
	private final RememberTokenRepository tokenRepository;

	public RememberTokenService(RememberTokenRepository tokenRepository) {
	    this.tokenRepository = tokenRepository;
	}
	public String createToken(User user, String deviceName) {
	    String token = generateToken();
	    RememberToken rememberToken = new RememberToken();
	    rememberToken.setUser(user);
	    rememberToken.setTokenHash(hashToken(token));
	    rememberToken.setDeviceName(deviceName);
	    rememberToken.setCreatedAt(LocalDateTime.now());
	    rememberToken.setLastUsedAt(LocalDateTime.now());
	    tokenRepository.save(rememberToken);
	    return token;
	}
	public RememberToken validateToken(String token) {
	    String tokenHash = hashToken(token);
	    RememberToken rememberToken = tokenRepository
	            .findByTokenHash(tokenHash)
	            .orElse(null);
	    if (rememberToken != null) {
	        rememberToken.setLastUsedAt(LocalDateTime.now());
	        tokenRepository.save(rememberToken);
	    }
	    return rememberToken;
	}
	public List<RememberToken> getUserDevices(Integer userId) {
	    return tokenRepository.findByUserUserId(userId);
	}
	public void deleteToken(String token) {
	    String tokenHash = hashToken(token);
	    tokenRepository.deleteByTokenHash(tokenHash);
	}
}
