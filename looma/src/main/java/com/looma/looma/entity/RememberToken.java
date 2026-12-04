package com.looma.looma.entity;

import java.time.LocalDateTime;
import jakarta.persistence.*;

@Entity
@Table(name = "remember_tokens")
public class RememberToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer tokenId; //رقم الجلسه

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user; //صاحب الحساب

    @Column(nullable = false, unique = true, length = 64)
    private String tokenHash; //نسخه مشفره من رمز الجهاز

    @Column(length = 100)
    private String deviceName; //اسم الجهاز
    private LocalDateTime createdAt; //وقت اول تسجيل دخول
    private LocalDateTime lastUsedAt; //تاريخ اخر استخدام

    // Getters and Setters

    public Integer getTokenId() {
        return tokenId;
    }

    public void setTokenId(Integer tokenId) {
        this.tokenId = tokenId;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getTokenHash() {
        return tokenHash;
    }

    public void setTokenHash(String tokenHash) {
        this.tokenHash = tokenHash;
    }

    public String getDeviceName() {
        return deviceName;
    }

    public void setDeviceName(String deviceName) {
        this.deviceName = deviceName;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getLastUsedAt() {
        return lastUsedAt;
    }

    public void setLastUsedAt(LocalDateTime lastUsedAt) {
        this.lastUsedAt = lastUsedAt;
    }
}
