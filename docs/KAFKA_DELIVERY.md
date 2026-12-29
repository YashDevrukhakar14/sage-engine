# Kafka Delivery Guarantees and Local Broker Limits

The gateway producer uses `acks=all`, idempotence, bounded retries, and
explicit request/delivery timeouts. `acks=all` waits for every replica that is
currently in sync; it does not by itself guarantee multiple durable copies.
The broker's `min.insync.replicas` and the topic replication factor determine
the minimum surviving in-sync replica count needed for a write.

## Local Compose deployment

`infra/docker-compose.yml` intentionally runs one Kafka broker. Its internal
topic replication factor and `KAFKA_MIN_INSYNC_REPLICAS` default to `1`.
Therefore the local profile can demonstrate producer acknowledgements and
idempotent retries, but it does **not** survive loss of that broker without
losing access to the only replica. This is a local development topology, not
an HA Kafka deployment.

## Multi-broker deployment configuration

For a cluster with at least three brokers, set both values consistently:

```text
SAGE_KAFKA_TOPIC_REPLICATION_FACTOR=3
SAGE_KAFKA_MIN_INSYNC_REPLICAS=2
```

Provision the broker cluster with at least three healthy brokers before
starting the gateway. The gateway's `gateway-telemetry` topic uses the
configured replication factor. With RF=3 and min ISR=2, writes continue while
two in-sync replicas are available; writes fail rather than acknowledge when
fewer than two remain. That is an intentional availability trade-off.

Do not treat the one-broker Compose setup as evidence of broker-failure
tolerance or replicated durability. The repository does not yet include a
multi-broker failure-injection test or a Kafka dead-letter consumer pipeline.
