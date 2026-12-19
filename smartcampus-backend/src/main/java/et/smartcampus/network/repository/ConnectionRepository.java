package et.smartcampus.network.repository;

import et.smartcampus.network.model.Connection;
import et.smartcampus.network.model.ConnectionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ConnectionRepository extends JpaRepository<Connection, UUID> {

    @Query("""
        SELECT c FROM Connection c
        WHERE (c.requester.id = :u1 AND c.recipient.id = :u2)
           OR (c.requester.id = :u2 AND c.recipient.id = :u1)
    """)
    Optional<Connection> findBetween(@Param("u1") UUID u1, @Param("u2") UUID u2);

    @Query("""
        SELECT c FROM Connection c
        JOIN FETCH c.requester
        JOIN FETCH c.recipient
        WHERE (c.requester.id = :userId OR c.recipient.id = :userId)
          AND c.status = :status
    """)
    List<Connection> findByUserAndStatus(@Param("userId") UUID userId, @Param("status") ConnectionStatus status);

    @Query("""
        SELECT c FROM Connection c
        JOIN FETCH c.requester
        WHERE c.recipient.id = :userId AND c.status = 'PENDING'
    """)
    List<Connection> findIncomingPending(@Param("userId") UUID userId);
}
