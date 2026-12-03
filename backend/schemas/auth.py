from pydantic import BaseModel, Field, ConfigDict

class PinVerifyRequest(BaseModel):
    pin: str = Field(..., min_length=4, max_length=4)

class UserOut(BaseModel):
    id: int
    name: str
    model_config = ConfigDict(from_attributes=True)