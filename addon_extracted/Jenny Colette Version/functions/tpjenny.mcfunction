gamerule sendcommandfeedback false
scoreboard players set @s[tag=!1tp] frtp 4
tag @s[scores={frtp=4}] add 1tp
execute @s[scores={frtp=4}] ~ ~ ~ tp @p ^ ^0.5 ^1 facing ~ ~-1 ~
execute @s[scores={frtp=4}] ~ ~ ~ inputpermission set @p movement disabled
execute @s[scores={frtp=4}] ~ ~ ~ tp @s
scoreboard players set @s[tag=1tp] frtp 3