import pytest
from pydantic import ValidationError

from ml_pipeline.inference_service.main import GatewayTelemetry


@pytest.fixture
def valid_telemetry():
    return {
        "session_id": "validation-test",
        "SAGE_Session_Depth": 25,
        "SAGE_Temporal_Variance": 0.2,
        "SAGE_Request_Velocity": 2,
        "SAGE_Behavioral_Diversity": 1,
        "SAGE_Endpoint_Concentration": 0.4,
        "SAGE_Cart_Ratio": 0.1,
    }


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("SAGE_Request_Velocity", float("nan")),
        ("SAGE_Temporal_Variance", float("inf")),
        ("SAGE_Request_Velocity", -0.1),
        ("SAGE_Cart_Ratio", 1.01),
        ("SAGE_Asset_Skip_Ratio", -0.01),
        ("SAGE_NonStatic_Long_Gap_Ratio", float("inf")),
    ],
)
def test_telemetry_rejects_nonfinite_or_out_of_range_features(valid_telemetry, field, value):
    with pytest.raises(ValidationError):
        GatewayTelemetry(**{**valid_telemetry, field: value})


def test_telemetry_accepts_valid_boundary_ratios(valid_telemetry):
    telemetry = GatewayTelemetry(
        **{
            **valid_telemetry,
            "SAGE_Endpoint_Concentration": 1,
            "SAGE_Cart_Ratio": 0,
            "SAGE_Asset_Skip_Ratio": 1,
            "SAGE_NonStatic_Long_Gap_Ratio": 0,
        }
    )

    assert telemetry.SAGE_Endpoint_Concentration == 1
    assert telemetry.SAGE_Asset_Skip_Ratio == 1
