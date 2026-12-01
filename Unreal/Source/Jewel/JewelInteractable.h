#pragma once
#include "CoreMinimal.h"
#include "UObject/Interface.h"
#include "JewelInteractable.generated.h"
UINTERFACE(BlueprintType)
class JEWEL_API UJewelInteractable : public UInterface { GENERATED_BODY() };
class JEWEL_API IJewelInteractable { GENERATED_BODY()
public:
 UFUNCTION(BlueprintNativeEvent, BlueprintCallable, Category="Jewel") void Interact(AActor* Player);
 UFUNCTION(BlueprintNativeEvent, BlueprintCallable, Category="Jewel") FText GetInteractionPrompt();
};