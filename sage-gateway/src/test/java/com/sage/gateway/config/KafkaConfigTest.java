package com.sage.gateway.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.assertEquals;

class KafkaConfigTest {

    @Test
    void telemetryTopicUsesConfiguredReplicationFactor() {
        KafkaConfig config = new KafkaConfig();
        ReflectionTestUtils.setField(config, "topicReplicationFactor", 3);

        NewTopic topic = config.gatewayTelemetryTopic();

        assertEquals(3, topic.numPartitions());
        assertEquals(3, topic.replicationFactor());
    }

    @Test
    void localDefaultUsesSingleReplicaExplicitly() {
        KafkaConfig config = new KafkaConfig();

        NewTopic topic = config.gatewayTelemetryTopic();

        assertEquals(1, topic.replicationFactor());
    }
}
