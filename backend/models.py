from pydantic import BaseModel
from typing import Optional


class HealthResponse(BaseModel):
    status: str
    total_schools: int
    total_districts: int


class TermMetrics(BaseModel):
    school_performance: Optional[float] = None
    sbt_conducted: Optional[float] = None
    project_assignment: Optional[float] = None
    project_feedback: Optional[float] = None
    project_presentation: Optional[float] = None
    school_visits: Optional[float] = None
    joint_visits: Optional[float] = None
    dos_survey: Optional[float] = None
    pba_teachers: Optional[float] = None
    rag_rating: Optional[str] = None


class SchoolRecord(BaseModel):
    school_id: str
    school_name: str
    district: str
    province: str
    school_type: Optional[str] = None
    term1: TermMetrics
    term2: TermMetrics
    term3: TermMetrics
    t3_rag_rating: Optional[str] = None


class DistrictRecord(BaseModel):
    name: str
    province: str
    school_count: int
    term1: TermMetrics
    term2: TermMetrics
    term3: TermMetrics
    t3_rag_rating: str


class ProvinceSummary(BaseModel):
    province: str
    school_count: int
    green_rate_t3: Optional[float] = None
    sbt_completion_t3: Optional[float] = None
    joint_visits_t3: Optional[float] = None


class TrendData(BaseModel):
    school_performance: list[float]
    sbt_completion: list[float]
    joint_visits: list[float]
    dos_survey: list[float]
    pba_update_call: list[float]
    camis_download: list[float]


class KPIResponse(BaseModel):
    total_schools: int
    total_teachers: int
    total_students: int
    schools_green_t3: float
    sbt_completion_t3: float
    joint_visits_t3: float
    dos_survey_t3: float
    trends: TrendData
    province_summary: list[ProvinceSummary]
