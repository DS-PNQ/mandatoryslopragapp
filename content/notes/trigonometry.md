---
id: trigonometry
title: Trigonometry and trigonometric identities
area: Precalculus
---
## Radians and the unit circle

An angle of $\theta$ radians cuts an arc of length $\theta$ from the unit circle, so a full turn is $2\pi$ and $180^\circ = \pi$. The point at angle $\theta$ is $(\cos\theta, \sin\theta)$, which gives $\sin^2\theta + \cos^2\theta = 1$ and $\tan\theta = \sin\theta / \cos\theta$. Standard values: $\sin\frac\pi6 = \frac12$, $\sin\frac\pi4 = \frac{\sqrt2}{2}$, $\sin\frac\pi3 = \frac{\sqrt3}{2}$, and cosine takes the same values in reverse order. Sine and cosine have period $2\pi$, tangent has period $\pi$. Dividing the Pythagorean identity by $\cos^2\theta$ gives $1 + \tan^2\theta = \sec^2\theta$.

## Addition and double-angle formulas

$$\sin(a \pm b) = \sin a\cos b \pm \cos a\sin b, \qquad \cos(a \pm b) = \cos a\cos b \mp \sin a\sin b.$$

They follow at once from Euler's formula $e^{i(a+b)} = e^{ia}e^{ib}$. Setting $a = b$: $\sin 2a = 2\sin a\cos a$ and $\cos 2a = \cos^2 a - \sin^2 a = 2\cos^2 a - 1 = 1 - 2\sin^2 a$. The last two give the power-reduction formulas $\cos^2 a = \frac{1 + \cos 2a}{2}$ and $\sin^2 a = \frac{1 - \cos 2a}{2}$, used to integrate $\sin^2 x$. Also $\tan(a + b) = \frac{\tan a + \tan b}{1 - \tan a\tan b}$.

## Product-to-sum and harmonic addition

Adding and subtracting the addition formulas gives $\sin a\cos b = \frac12[\sin(a + b) + \sin(a - b)]$, $\cos a\cos b = \frac12[\cos(a - b) + \cos(a + b)]$ and $\sin a\sin b = \frac12[\cos(a - b) - \cos(a + b)]$. Any combination $a\cos x + b\sin x$ equals $R\cos(x - \varphi)$ with $R = \sqrt{a^2 + b^2}$ and $\tan\varphi = b/a$, so its maximum is $\sqrt{a^2 + b^2}$. Example: $3\cos x + 4\sin x$ has amplitude $5$.

## Laws of sines and cosines

In a triangle with sides $a, b, c$ opposite angles $A, B, C$,

$$\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C} = 2R, \qquad c^2 = a^2 + b^2 - 2ab\cos C,$$

where $R$ is the circumradius. The law of cosines generalises Pythagoras ($C = \pi/2$) and finds an angle from three sides. The area is $\frac12 ab\sin C$, or $\sqrt{s(s - a)(s - b)(s - c)}$ with $s$ the semi-perimeter (Heron's formula); the $3$-$4$-$5$ triangle has area $6$.

## Inverse trigonometric functions

Restricted to $[-\frac\pi2, \frac\pi2]$, sine is invertible with inverse $\arcsin: [-1, 1] \to [-\frac\pi2, \frac\pi2]$; $\arccos$ maps $[-1, 1]$ to $[0, \pi]$ and $\arctan$ maps $\mathbb R$ to $(-\frac\pi2, \frac\pi2)$. Their derivatives are $\frac{d}{dx}\arcsin x = \frac{1}{\sqrt{1 - x^2}}$ and $\frac{d}{dx}\arctan x = \frac{1}{1 + x^2}$. Note $\arcsin(\sin x) = x$ only for $x$ in $[-\frac\pi2, \frac\pi2]$: $\arcsin(\sin \pi) = 0$. Integrating $\frac1{1 + x^2}$ term by term gives the Leibniz series $\frac\pi4 = 1 - \frac13 + \frac15 - \cdots$.
