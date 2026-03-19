package com.nexabank.kafka;

import com.nexabank.entity.Transaction;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionEvent {
    private String eventType;        // TRANSACTION_CREATED, TRANSFER_COMPLETED
    private Long transactionId;
    private Long accountId;
    private Long userId;
    private Transaction.TransactionType type;
    private BigDecimal amount;
    private String reference;
    private String status;
    private LocalDateTime timestamp;
    private String description;
}
