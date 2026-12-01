#include "JewelCharacter.h"
#include "JewelInteractable.h"
#include "Camera/CameraComponent.h"
#include "GameFramework/SpringArmComponent.h"
#include "GameFramework/CharacterMovementComponent.h"
AJewelCharacter::AJewelCharacter(){
 bUseControllerRotationYaw=false;
 GetCharacterMovement()->bOrientRotationToMovement=true;
 GetCharacterMovement()->MaxWalkSpeed=350.f;
 CameraBoom=CreateDefaultSubobject<USpringArmComponent>(TEXT("CameraBoom"));
 CameraBoom->SetupAttachment(RootComponent);CameraBoom->TargetArmLength=350.f;CameraBoom->bUsePawnControlRotation=true;
 FollowCamera=CreateDefaultSubobject<UCameraComponent>(TEXT("FollowCamera"));
 FollowCamera->SetupAttachment(CameraBoom,USpringArmComponent::SocketName);
}
void AJewelCharacter::Move(FVector2D Axis){if(!Controller)return;FRotator Yaw(0,Controller->GetControlRotation().Yaw,0);AddMovementInput(FRotationMatrix(Yaw).GetUnitAxis(EAxis::X),Axis.Y);AddMovementInput(FRotationMatrix(Yaw).GetUnitAxis(EAxis::Y),Axis.X);}
void AJewelCharacter::Look(FVector2D Axis){AddControllerYawInput(Axis.X);AddControllerPitchInput(Axis.Y);}
AActor* AJewelCharacter::FindInteractionTarget() const {if(!GetWorld())return nullptr;FHitResult Hit;FCollisionQueryParams Params;Params.AddIgnoredActor(this);FVector Start=GetActorLocation()+FVector(0,0,50);FVector End=Start+GetActorForwardVector()*240; if(GetWorld()->SweepSingleByChannel(Hit,Start,End,FQuat::Identity,ECC_Visibility,FCollisionShape::MakeSphere(45),Params)){AActor* A=Hit.GetActor();if(A&&A->GetClass()->ImplementsInterface(UJewelInteractable::StaticClass()))return A;}return nullptr;}
void AJewelCharacter::Interact(){if(AActor* A=FindInteractionTarget())IJewelInteractable::Execute_Interact(A,this);}