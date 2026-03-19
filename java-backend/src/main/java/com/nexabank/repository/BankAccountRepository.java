package com.nexabank.repository;

import com.nexabank.entity.BankAccount;
import com.nexabank.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface BankAccountRepository extends JpaRepository<BankAccount, Long> {
    List<BankAccount> findByUserOrderByCreatedAtDesc(User user);
    Optional<BankAccount> findByAccountNumber(String accountNumber);
    boolean existsByAccountNumber(String accountNumber);

    @Query("SELECT SUM(a.balance) FROM BankAccount a WHERE a.user = :user AND a.status = 'ACTIVE'")
    Optional<BigDecimal> sumBalanceByUser(User user);
}
