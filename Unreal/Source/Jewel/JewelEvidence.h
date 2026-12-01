#pragma once
#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "JewelEvidence.generated.h"
UCLASS()
class JEWEL_API UJewelEvidence : public UGameInstanceSubsystem {
 GENERATED_BODY()
public:
 UPROPERTY(BlueprintReadOnly) TSet<FName> Discoveries;
 UPROPERTY(BlueprintReadOnly) TMap<FName,int32> Relationships;
 UFUNCTION(BlueprintCallable) void Discover(FName Id){Discoveries.Add(Id);}
 UFUNCTION(BlueprintCallable) void ChangeTrust(FName Person,int32 Delta){int32& Value=Relationships.FindOrAdd(Person);Value=FMath::Clamp(Value+Delta,-100,100);}
 UFUNCTION(BlueprintPure) bool CanPresentCommission() const {return Discoveries.Contains(FName(TEXT("Craft")))&&Discoveries.Contains(FName(TEXT("Trade")))&&Discoveries.Contains(FName(TEXT("RoyalName")));}
};