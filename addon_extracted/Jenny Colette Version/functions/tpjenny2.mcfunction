gamerule sendcommandfeedback false
scoreboard players set @s[tag=!1tp] frtp 4
tag @s[scores={frtp=4}] add 1tp
execute @s[scores={frtp=4}] ~ ~ ~ tp @p ^ ^-0.4 ^-1 facing ~ ~-0.8 ~
execute @s[scores={frtp=4}] ~ ~ ~ inputpermission set @p movement disabled
scoreboard players set @s[tag=1tp] frtp 3