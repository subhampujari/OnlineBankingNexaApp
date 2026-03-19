package com.nexabank.repository;

import com.nexabank.entity.BankAccount;
import com.nexabank.entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    Page<Transaction> findByAccountOrderByCreatedAtDesc(BankAccount account, Pageable pageable);

    @Query("SELECT t FROM Transaction t WHERE t.account IN :accounts ORDER BY t.createdAt DESC")
    Page<Transaction> findByAccountsOrderByCreatedAtDesc(@Param("accounts") List<BankAccount> accounts, Pageable pageable);

    @Query("SELECT SUM(t.amount) FROM Transaction t WHERE t.account = :account AND t.type = :type AND t.createdAt >= :since AND t.status = 'COMPLETED'")
    BigDecimal sumAmountByAccountAndTypeAndCreatedAtAfter(
        @Param("account") BankAccount account,
        @Param("type") Transaction.TransactionType type,
        @Param("since") LocalDateTime since
    );
}
