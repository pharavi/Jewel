#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "JewelCharacter.generated.h"
class USpringArmComponent;
class UCameraComponent;
UCLASS()
class JEWEL_API AJewelCharacter : public ACharacter {
 GENERATED_BODY()
public:
 AJewelCharacter();
 UPROPERTY(VisibleAnywhere, BlueprintReadOnly) TObjectPtr<USpringArmComponent> CameraBoom;
 UPROPERTY(VisibleAnywhere, BlueprintReadOnly) TObjectPtr<UCameraComponent> FollowCamera;
 UFUNCTION(BlueprintCallable) void Move(FVector2D Axis);
 UFUNCTION(BlueprintCallable) void Look(FVector2D Axis);
 UFUNCTION(BlueprintCallable) AActor* FindInteractionTarget() const;
 UFUNCTION(BlueprintCallable) void Interact();
};